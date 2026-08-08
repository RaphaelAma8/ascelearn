import { prisma } from "@/lib/prisma";

/**
 * Recomputes an enrollment's progress percentage from actual LessonProgress
 * rows, rather than trusting a stored guess. Call this after any lesson
 * completion, quiz pass, or assignment submission that should count toward
 * course progress.
 */
export async function recalcEnrollmentProgress(studentId: string, courseId: string) {
  const totalLessons = await prisma.lesson.count({
    where: { section: { courseId } },
  });
  if (totalLessons === 0) return;

  const completedLessons = await prisma.lessonProgress.count({
    where: { studentId, completed: true, lesson: { section: { courseId } } },
  });

  const progress = Math.round((completedLessons / totalLessons) * 100);

  await prisma.enrollment.update({
    where: { studentId_courseId: { studentId, courseId } },
    data: { progress },
  });

  return progress;
}

/** Finds the first lesson a student hasn't completed yet, for "Continue learning". */
export async function findNextLesson(studentId: string, courseId: string) {
  const sections = await prisma.section.findMany({
    where: { courseId },
    orderBy: { order: "asc" },
    include: { lessons: { orderBy: { order: "asc" } } },
  });
  const allLessons = sections.flatMap((s) => s.lessons);
  if (allLessons.length === 0) return null;

  const progressRows = await prisma.lessonProgress.findMany({
    where: { studentId, lessonId: { in: allLessons.map((l) => l.id) }, completed: true },
    select: { lessonId: true },
  });
  const completedIds = new Set(progressRows.map((p) => p.lessonId));

  return allLessons.find((l) => !completedIds.has(l.id)) || allLessons[0];
}
