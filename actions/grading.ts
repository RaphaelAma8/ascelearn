"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notify } from "@/lib/notify";
import { revalidatePath } from "next/cache";

export type GradeFormState = { error?: string; success?: boolean };

export async function gradeSubmission(submissionId: string, _prevState: GradeFormState | null, formData: FormData): Promise<GradeFormState> {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "INSTRUCTOR") return { error: "Only instructors can grade submissions." };

  const submission = await prisma.assignmentSubmission.findUnique({
    where: { id: submissionId },
    include: { assignment: { include: { lesson: { include: { section: { include: { course: true } } } } } }, student: true },
  });
  if (!submission) return { error: "Submission not found." };
  if (submission.assignment.lesson.section.course.instructorId !== session.user.id) {
    return { error: "You can only grade submissions for your own courses." };
  }

  const grade = Number(formData.get("grade") || 0);
  const feedback = String(formData.get("feedback") || "").trim();

  if (!Number.isFinite(grade) || grade < 0 || grade > 100) return { error: "Grade must be between 0 and 100." };

  await prisma.assignmentSubmission.update({
    where: { id: submissionId },
    data: { grade: Math.round(grade), feedback: feedback || null, gradedAt: new Date() },
  });

  await notify(
    submission.studentId,
    "assignment_graded",
    "Assignment graded",
    `You received ${Math.round(grade)}/100 on "${submission.assignment.lesson.title}".${feedback ? ` Feedback: ${feedback}` : ""}`,
    `/learn/${submission.assignment.lesson.section.course.id}?lesson=${submission.assignment.lessonId}`
  );

  revalidatePath("/instructor/dashboard");
  return { success: true };
}
