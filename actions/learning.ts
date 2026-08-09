"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { recalcEnrollmentProgress } from "@/lib/progress";
import { storage, validateUpload } from "@/lib/storage";
import { gradeQuiz, type GradableQuestion } from "@/lib/quizGrading";
import { revalidatePath } from "next/cache";

async function requireEnrolledStudent(lessonId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "STUDENT") throw new Error("Only enrolled students can do this.");

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { section: { include: { course: true } } },
  });
  if (!lesson) throw new Error("Lesson not found.");

  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId: session.user.id, courseId: lesson.section.courseId } },
  });
  if (!enrollment) throw new Error("You must be enrolled in this course to access this lesson.");

  return { studentId: session.user.id, lesson };
}

export async function markLessonComplete(lessonId: string): Promise<{ error?: string }> {
  let studentId: string, lesson: Awaited<ReturnType<typeof requireEnrolledStudent>>["lesson"];
  try {
    ({ studentId, lesson } = await requireEnrolledStudent(lessonId));
  } catch (e: any) {
    return { error: e?.message || "You don't have access to this lesson." };
  }

  await prisma.lessonProgress.upsert({
    where: { lessonId_studentId: { lessonId, studentId } },
    update: { completed: true, completedAt: new Date() },
    create: { lessonId, studentId, completed: true, completedAt: new Date() },
  });

  await recalcEnrollmentProgress(studentId, lesson.section.courseId);
  revalidatePath(`/learn/${lesson.section.courseId}`);
  revalidatePath("/student/dashboard");
  return {};
}

export async function submitQuizAttempt(quizId: string, rawAnswers: Record<string, string[]>) {
  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: { questions: { include: { options: true } }, lesson: { include: { section: true } } },
  });
  if (!quiz) throw new Error("Quiz not found.");

  const { studentId } = await requireEnrolledStudent(quiz.lessonId);

  // Normalize everything into the gradeQuiz's simple "array of correct answer tokens" shape.
  const gradableQuestions: GradableQuestion[] = quiz.questions.map((q) => {
    if (q.type === "SHORT_ANSWER") {
      const accepted = q.options.find((o) => o.isCorrect)?.text.trim().toLowerCase() || "";
      return { id: q.id, correctAnswer: accepted ? [accepted] : [] };
    }
    return { id: q.id, correctAnswer: q.options.filter((o) => o.isCorrect).map((o) => o.id) };
  });

  const normalizedAnswers: Record<string, string[]> = {};
  for (const q of quiz.questions) {
    if (q.type === "SHORT_ANSWER") {
      normalizedAnswers[q.id] = [(rawAnswers[q.id]?.[0] || "").trim().toLowerCase()];
    } else {
      normalizedAnswers[q.id] = rawAnswers[q.id] || [];
    }
  }

  const result = gradeQuiz(gradableQuestions, normalizedAnswers, quiz.passingScore);

  await prisma.quizAttempt.create({
    data: { quizId, studentId, score: result.score, passed: result.passed, answers: rawAnswers as any },
  });

  if (result.passed) {
    await prisma.lessonProgress.upsert({
      where: { lessonId_studentId: { lessonId: quiz.lessonId, studentId } },
      update: { completed: true, completedAt: new Date() },
      create: { lessonId: quiz.lessonId, studentId, completed: true, completedAt: new Date() },
    });
    await recalcEnrollmentProgress(studentId, quiz.lesson.section.courseId);
  }

  revalidatePath(`/learn/${quiz.lesson.section.courseId}`);
  return result;
}

export async function submitAssignment(assignmentId: string, _prevState: { error?: string } | null, formData: FormData): Promise<{ error?: string }> {
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: { lesson: { include: { section: true } } },
  });
  if (!assignment) return { error: "Assignment not found." };

  let studentId: string;
  try {
    ({ studentId } = await requireEnrolledStudent(assignment.lessonId));
  } catch (e: any) {
    return { error: e?.message || "You must be enrolled to submit this assignment." };
  }

  const textAnswer = String(formData.get("textAnswer") || "").trim();
  const file = formData.get("file") as File | null;

  let fileUrl: string | null = null;
  if (file && file.size > 0) {
    const validation = validateUpload(
      { name: file.name, size: file.size },
      { allowedExtensions: assignment.allowedFileTypes, maxSizeMb: assignment.maxFileSizeMb }
    );
    if (!validation.valid) return { error: validation.error };

    const buffer = Buffer.from(await file.arrayBuffer());
    const key = await storage.upload(buffer, file.name, `assignments/${assignmentId}`);
    fileUrl = storage.getUrl(key);
  }

  if (!textAnswer && !fileUrl) return { error: "Submit either a text answer or a file." };

  await prisma.assignmentSubmission.create({
    data: { assignmentId, studentId, textAnswer: textAnswer || null, fileUrl },
  });

  // Assignments are marked complete on submission; grading is a separate instructor step
  // (feedback/grade fields are updated later without re-opening the completion gate).
  await prisma.lessonProgress.upsert({
    where: { lessonId_studentId: { lessonId: assignment.lessonId, studentId } },
    update: { completed: true, completedAt: new Date() },
    create: { lessonId: assignment.lessonId, studentId, completed: true, completedAt: new Date() },
  });
  await recalcEnrollmentProgress(studentId, assignment.lesson.section.courseId);

  revalidatePath(`/learn/${assignment.lesson.section.courseId}`);
  return {};
}
